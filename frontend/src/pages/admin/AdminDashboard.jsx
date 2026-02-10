import React from 'react';
import { Result, Button } from 'antd';
import { Link } from 'react-router-dom';

/**
 * AdminDashboard - Placeholder (Phần của Việt)
 */
const AdminDashboard = () => {
  return (
    <div style={{ paddingTop: 120, minHeight: '80vh' }}>
      <Result
        status="info"
        title="Admin Dashboard"
        subTitle="Trang quản trị sẽ được implement trong Sprint tiếp theo"
        extra={[
          <Link to="/" key="home">
            <Button type="primary">Về trang chủ</Button>
          </Link>
        ]}
      />
    </div>
  );
};

export default AdminDashboard;

