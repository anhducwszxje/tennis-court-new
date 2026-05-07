import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Card, Button, Radio, Typography, message, Spin } from 'antd';
import useFetch from '../../hooks/useFetch';
import paymentAPI from '../../services/paymentAPI';

const { Title, Text } = Typography;

const PaymentCheckoutPage = () => {
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();

  const initialType = searchParams.get('paymentType') || 'FULL_PAYMENT';
  const [paymentType, setPaymentType] = useState(initialType);
  const [submitting, setSubmitting] = useState(false);
  const cancelled = searchParams.get('cancelled') === 'true';

  const { data: booking, loading } = useFetch(`/bookings/${bookingId}`);

  const amountToPay = useMemo(() => {
    const total = Number(booking?.totalPrice || 0);
    if (paymentType === 'DEPOSIT') return Math.ceil(total * 0.5);
    return total;
  }, [booking, paymentType]);

  const formatMoney = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0);

  useEffect(() => {
    if (cancelled) {
      message.warning('Bạn đã hủy thanh toán. Có thể chọn phương thức và thanh toán lại.');
    }
  }, [cancelled]);

  const handleCheckout = async () => {
    try {
      setSubmitting(true);
      const response = await paymentAPI.createVNPayCheckout(Number(bookingId), paymentType);
      const paymentUrl = response?.result?.paymentUrl;

      if (!paymentUrl) {
        throw new Error('Không tạo được URL thanh toán VNPay');
      }

      window.location.href = paymentUrl;
    } catch (error) {
      message.error(error?.message || 'Không thể khởi tạo thanh toán VNPay');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 120px)',
        padding: '96px 24px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Card style={{ width: '100%', maxWidth: 840 }}>
        <Title level={3}>Checkout Thanh Toán VNPay</Title>
        <Text>Booking ID: #{bookingId}</Text>
        <br />
        <Text>Tên sân: {booking?.courtName || '--'}</Text>
        <br />
        <Text>Tổng tiền booking: {formatMoney(booking?.totalPrice)}</Text>

        <div style={{ marginTop: 20 }}>
          <Text strong>Chọn hình thức thanh toán online:</Text>
          <Radio.Group
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value)}
            style={{ display: 'block', marginTop: 12 }}
          >
            <Radio value="FULL_PAYMENT">FULL PAYMENT - Thanh toán toàn bộ</Radio>
            <br />
            <Radio value="DEPOSIT">DEPOSIT - Đặt cọc 50% (Sân + Dịch vụ)</Radio>
          </Radio.Group>
        </div>

        <div style={{ marginTop: 20, padding: 12, borderRadius: 8, background: 'rgba(201,243,29,0.1)' }}>
          <Text strong>Số tiền sẽ thanh toán: {formatMoney(amountToPay)}</Text>
        </div>

        <Button
          type="primary"
          size="large"
          style={{ marginTop: 20 }}
          loading={submitting}
          onClick={handleCheckout}
        >
          THANH TOÁN VỚI VNPAY
        </Button>
      </Card>
    </div>
  );
};

export default PaymentCheckoutPage;
