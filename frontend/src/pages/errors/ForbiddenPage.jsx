import React from 'react';
import { Result, Button } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { ROUTES } from '../../utils/constants';

// trang 403 - không đủ quyền truy cập
const ForbiddenPage = () => {
  const location = useLocation();
  const blockedPath = location.state?.from;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-dark)',
      padding: '24px',
    }}>
      <Result
        status="403"
        title={<span style={{ color: 'var(--text-primary)' }}>403 - Forbidden</span>}
        subTitle={(
          <span style={{ color: 'var(--text-secondary)' }}>
            You do not have permission to access this page.
            {blockedPath ? ` (${blockedPath})` : ''}
          </span>
        )}
        extra={[
          <Link to={ROUTES.HOME} key="home">
            <Button type="primary" icon={<HomeOutlined />} size="large">
              Về trang chủ
            </Button>
          </Link>,
          <Button key="back" icon={<ArrowLeftOutlined />} size="large" onClick={() => window.history.back()}>
            Quay lại
          </Button>,
        ]}
      />
    </div>
  );
};

export default ForbiddenPage;
