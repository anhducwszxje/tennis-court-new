import React from 'react';
import { Result, Button } from 'antd';
import { Link } from 'react-router-dom';

/**
 * MyBookingsPage - Placeholder (Người 3 sẽ implement)
 */
const MyBookingsPage = () => {
  return (
    <div style={{ paddingTop: 120, minHeight: '80vh' }}>
      <Result
        status="info"
        title="Lịch sử đặt sân"
        subTitle="Trang này sẽ được Người 3 (Booking Management) implement chi tiết"
        extra={[
          <Link to="/courts" key="courts">
            <Button type="primary">Đặt sân mới</Button>
          </Link>
        ]}
      />
    </div>
  );
};

export default MyBookingsPage;

