import React from 'react';
import { Result, Button } from 'antd';
import { Link } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';

/**
 * NotFoundPage - Trang 404 theo style Fuzio
 */
const NotFoundPage = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-dark)',
      padding: '24px'
    }}>
      <Result
        status="404"
        title={<span style={{ color: 'var(--text-primary)' }}>404</span>}
        subTitle={<span style={{ color: 'var(--text-secondary)' }}>Xin lỗi, trang bạn tìm kiếm không tồn tại.</span>}
        extra={
          <Link to="/">
            <Button type="primary" icon={<HomeOutlined />} size="large">
              Về trang chủ
            </Button>
          </Link>
        }
      />
    </div>
  );
};

export default NotFoundPage;

