import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { useApp } from '../../context/AppContext';
import { ROUTES } from '../../utils/constants';

const LoginSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useApp();
  const provider = searchParams.get('provider');

  useEffect(() => {
    const accessToken = searchParams.get('accessToken');
    const refreshToken = searchParams.get('refreshToken');
    const username = searchParams.get('username');
    const email = searchParams.get('email');
    const userId = searchParams.get('userId');

    if (!accessToken || !username || !email || !userId) {
      navigate(ROUTES.LOGIN, { replace: true });
      return;
    }

    const userData = {
      userId: Number(userId),
      username,
      email,
    };

    login(userData, accessToken, refreshToken || null);

    const target = sessionStorage.getItem('oauth2_redirect_to') || ROUTES.HOME;
    sessionStorage.removeItem('oauth2_redirect_to');
    navigate(target, { replace: true });
  }, [login, navigate, searchParams]);

  return (
    <div className="page-loader" style={{ minHeight: '60vh' }}>
      <Spin
        indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />}
        tip={`Đang xử lý đăng nhập${provider ? ` bằng ${provider === 'facebook' ? 'Facebook' : 'Google'}` : ''}...`}
      />
    </div>
  );
};

export default LoginSuccessPage;

