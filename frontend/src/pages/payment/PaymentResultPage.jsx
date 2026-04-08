import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Result, Button } from 'antd';
import { ROUTES } from '../../utils/constants';

const PaymentResultPage = () => {
  const [params] = useSearchParams();

  const status = params.get('status');
  const bookingId = params.get('bookingId');
  const amount = params.get('amount');
  const paymentType = params.get('paymentType');

  const success = status === 'success';

  return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Result
        status={success ? 'success' : 'error'}
        title={success ? 'Thanh toán VNPay thành công' : 'Thanh toán VNPay thất bại'}
        subTitle={`Booking #${bookingId || '--'} | Số tiền: ${amount || '--'} VND | Hình thức: ${paymentType || '--'}`}
        extra={[
          <Link key="home" to={ROUTES.HOME}>
            <Button type="primary">Về trang chủ</Button>
          </Link>,
          <Link key="bookings" to={ROUTES.MY_BOOKINGS}>
            <Button>Xem lịch sử đặt sân</Button>
          </Link>,
        ]}
      />
    </div>
  );
};

export default PaymentResultPage;
