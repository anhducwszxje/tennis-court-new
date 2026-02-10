import React from 'react';
import { Result, Button } from 'antd';
import { Link } from 'react-router-dom';

/**
 * ProfilePage - Placeholder (Người 1 sẽ implement)
 */
const ProfilePage = () => {
  return (
    <div style={{ paddingTop: 120, minHeight: '80vh' }}>
      <Result
        status="info"
        title="Tài khoản của tôi"
        subTitle="Trang này sẽ được Người 1 (Auth & User Management) implement chi tiết"
        extra={[
          <Link to="/" key="home">
            <Button type="primary">Về trang chủ</Button>
          </Link>
        ]}
      />
    </div>
  );
};

export default ProfilePage;

