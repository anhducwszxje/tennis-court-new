import React from 'react';
import { Result, Button } from 'antd';
import { ReloadOutlined, HomeOutlined } from '@ant-design/icons';

/**
 * ErrorBoundary Component - Bắt lỗi JavaScript và hiển thị UI thay thế.
 * Ngăn không cho toàn bộ ứng dụng bị crash khi có lỗi.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    // Cập nhật state để render UI thay thế
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log lỗi để debug
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    this.setState({
      error: error,
      errorInfo: errorInfo
    });

    // Có thể gửi lỗi lên server monitoring ở đây
    // logErrorToService(error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-container" style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          background: 'var(--bg-dark)'
        }}>
          <Result
            status="warning"
            title="Đã có lỗi xảy ra"
            subTitle="Xin lỗi, đã có sự cố xảy ra. Vui lòng thử tải lại trang hoặc quay về trang chủ."
            extra={[
              <Button
                type="primary"
                key="reload"
                icon={<ReloadOutlined />}
                onClick={this.handleReload}
              >
                Tải lại trang
              </Button>,
              <Button
                key="home"
                icon={<HomeOutlined />}
                onClick={this.handleGoHome}
              >
                Về trang chủ
              </Button>,
            ]}
          />

          {/* Hiển thị chi tiết lỗi trong development */}
          {import.meta.env.DEV && this.state.error && (
            <details style={{
              marginTop: '24px',
              padding: '16px',
              background: 'var(--bg-card)',
              borderRadius: '8px',
              maxWidth: '600px',
              width: '100%'
            }}>
              <summary style={{
                cursor: 'pointer',
                color: 'var(--accent-error)',
                marginBottom: '12px'
              }}>
                Chi tiết lỗi (Development only)
              </summary>
              <pre style={{
                color: 'var(--text-secondary)',
                fontSize: '12px',
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {this.state.error && this.state.error.toString()}
                {this.state.errorInfo && this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

