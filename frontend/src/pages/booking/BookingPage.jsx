import React from 'react';
import { Result, Button } from 'antd';
import { Link } from 'react-router-dom';

/**
 * BookingPage - Placeholder (Người 3 sẽ implement)
 */
const BookingPage = () => {
  return (
    <div style={{ paddingTop: 120, minHeight: '80vh' }}>
      <Result
        status="info"
        title="Đặt Sân Tennis"
        subTitle="Trang này sẽ được Người 3 (Booking Management) implement chi tiết"
        extra={[
          <Link to="/courts" key="courts">
            <Button type="primary">Xem danh sách sân</Button>
          </Link>
        ]}
      />
    </div>
  );
};

export default BookingPage;

