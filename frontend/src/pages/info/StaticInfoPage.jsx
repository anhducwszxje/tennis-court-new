import React from 'react';
import { Result, Button } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';

const PAGE_CONTENT = {
  '/about': {
    title: 'Giới thiệu',
    subTitle: 'Nền tảng đặt sân tennis trực tuyến, hỗ trợ đặt sân nhanh và minh bạch.',
  },
  '/contact': {
    title: 'Liên hệ',
    subTitle: 'Bạn có thể liên hệ đội ngũ hỗ trợ qua email hoặc hotline ở phần chân trang.',
  },
  '/pricing': {
    title: 'Bảng giá',
    subTitle: 'Giá thuê sân phụ thuộc vào khung giờ, loại sân và ưu đãi đang áp dụng.',
  },
  '/guide': {
    title: 'Hướng dẫn đặt sân',
    subTitle: 'Chọn sân, chọn thời gian, xác nhận thanh toán và theo dõi lịch sử đặt sân.',
  },
  '/faq': {
    title: 'Câu hỏi thường gặp',
    subTitle: 'Các câu hỏi về đặt sân, hủy lịch, hoàn tiền và thanh toán sẽ được cập nhật tại đây.',
  },
  '/refund-policy': {
    title: 'Chính sách hoàn tiền',
    subTitle: 'Hoàn tiền phụ thuộc thời điểm hủy lịch và trạng thái xác nhận của booking.',
  },
  '/terms': {
    title: 'Điều khoản sử dụng',
    subTitle: 'Vui lòng đọc kỹ điều khoản khi sử dụng dịch vụ đặt sân trên hệ thống.',
  },
  '/privacy': {
    title: 'Chính sách bảo mật',
    subTitle: 'Thông tin người dùng được bảo vệ theo chính sách riêng tư của hệ thống.',
  },
  '/cookies': {
    title: 'Chính sách Cookies',
    subTitle: 'Hệ thống sử dụng cookies để cải thiện trải nghiệm sử dụng và ghi nhớ phiên làm việc.',
  },
  '/settings': {
    title: 'Cài đặt',
    subTitle: 'Trang cài đặt đang được phát triển và sẽ sớm được cập nhật.',
  },
};

const StaticInfoPage = () => {
  const { pathname } = useLocation();
  const currentPath = pathname;
  const content = PAGE_CONTENT[currentPath] || {
    title: 'Thông tin',
    subTitle: 'Nội dung đang được cập nhật.',
  };

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <Result
        status="info"
        title={content.title}
        subTitle={content.subTitle}
        extra={
          <Link to="/">
            <Button type="primary" icon={<HomeOutlined />}>
              Về trang chủ
            </Button>
          </Link>
        }
      />
    </div>
  );
};

export default StaticInfoPage;
