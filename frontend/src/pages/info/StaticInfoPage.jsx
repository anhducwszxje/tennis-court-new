import React from 'react';
import { Result, Button } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { HomeOutlined, MailOutlined, PhoneOutlined, EnvironmentOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import './StaticInfoPage.css';

const PAGE_CONTENT = {
  '/about': {
    title: 'Giới thiệu',
    subTitle: 'Nền tảng đặt sân tennis trực tuyến với định hướng sản phẩm thực tế, chuyên nghiệp và dễ mở rộng.',
  },
  '/contact': {
    title: 'Liên hệ',
    subTitle: 'Bạn có thể liên hệ trực tiếp với đội ngũ phát triển qua email và địa chỉ hỗ trợ tại Hà Đông, Hà Nội.',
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

  if (currentPath === '/about') {
    return (
      <div className="static-info-page static-info-with-hero">
        <section className="static-hero">
          <div className="static-hero-overlay" />
          <img
            src="https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=1600&q=80"
            alt="Tennis center"
            className="static-hero-image"
          />
          <div className="container static-hero-content">
            <h1>{content.title}</h1>
            <p>{content.subTitle}</p>
          </div>
        </section>

        <section className="container static-section">
          <div className="static-grid">
            <article className="static-card static-about-full">
              <h3>Nền tảng đặt sân chuyên nghiệp</h3>
              <p>
                TennisCourt là hệ thống đặt sân trực tuyến được phát triển theo định hướng chuyên nghiệp,
                tập trung vào trải nghiệm người dùng, tính minh bạch dữ liệu và khả năng vận hành ổn định.
                Nền tảng cho phép người chơi dễ dàng tra cứu sân, chọn khung giờ phù hợp, theo dõi lịch sử đặt sân
                và nhận thông báo tức thời trong suốt quá trình sử dụng.
              </p>
              <p>
                Đồng thời, đây cũng là bài tập lớn môn Lập trình Web của Nhóm 5. Toàn bộ giao diện,
                luồng nghiệp vụ và cấu trúc hệ thống được nhóm đầu tư nghiêm túc với tinh thần học thuật
                và tính ứng dụng thực tế cao, nhằm tạo ra một sản phẩm chỉn chu, rõ ràng và sẵn sàng mở rộng.
              </p>
              <div className="static-about-points">
                <div className="static-about-point">
                  <CheckCircleOutlined />
                  <span>Vận hành chuyên nghiệp với quy trình đặt sân và xác nhận rõ ràng</span>
                </div>
                <div className="static-about-point">
                  <CheckCircleOutlined />
                  <span>Hệ thống được thiết kế theo hướng mở rộng, ổn định và dễ bảo trì</span>
                </div>
                <div className="static-about-point">
                  <CheckCircleOutlined />
                  <span>Sản phẩm được đầu tư kỹ lưỡng với tinh thần học thuật và tính ứng dụng cao</span>
                </div>
              </div>
            </article>
          </div>

          <div className="static-grid" style={{ marginTop: 20 }}>
            <article className="static-card">
              <h3>Sứ mệnh</h3>
              <p>
                Kết nối cộng đồng tennis với hệ thống sân chất lượng cao thông qua trải nghiệm đặt sân trực tuyến
                minh bạch, nhanh chóng và an toàn. Chúng tôi tập trung tối ưu từng điểm chạm: từ tìm sân,
                chọn giờ, xác nhận thanh toán cho tới theo dõi lịch sử đặt sân.
              </p>
            </article>
            <article className="static-card">
              <h3>Tầm nhìn</h3>
              <p>
                Trở thành nền tảng quản lý và đặt sân tennis hàng đầu tại Việt Nam, đồng hành cùng câu lạc bộ,
                người chơi phong trào và người chơi chuyên nghiệp ở mọi cấp độ với hệ thống vận hành ổn định,
                dữ liệu rõ ràng và khả năng mở rộng lâu dài.
              </p>
            </article>
            <article className="static-card">
              <h3>Giá trị cốt lõi</h3>
              <p>
                Minh bạch lịch sân, chuẩn hóa chất lượng dịch vụ, hỗ trợ nhanh và liên tục tối ưu trải nghiệm người dùng.
                Nhóm phát triển đã đầu tư nhiều thời gian và công sức để hướng đến một sản phẩm
                chỉn chu, có giá trị thực tiễn và khả năng mở rộng trong tương lai.
              </p>
            </article>
          </div>

          <div className="static-actions">
            <Link to="/courts">
              <Button type="primary" size="large">Khám phá sân ngay</Button>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (currentPath === '/contact') {
    const contacts = [
      {
        icon: <PhoneOutlined />,
        title: 'Hotline',
        value: '1900 8989',
        note: 'Hỗ trợ trực tiếp trong giờ hành chính'
      },
      {
        icon: <MailOutlined />,
        title: 'Email hỗ trợ',
        value: 'ltwsantennis@gmail.com',
        note: 'Phản hồi trong thời gian sớm nhất'
      },
      {
        icon: <EnvironmentOutlined />,
        title: 'Văn phòng',
        value: 'Hà Đông, Hà Nội',
        note: 'Hỗ trợ đối tác và người dùng hệ thống'
      }
    ];

    return (
      <div className="static-info-page static-info-no-hero">
        <section className="container static-section static-contact-section">
          <div className="static-contact-header">
            <h1>{content.title}</h1>
            <p>{content.subTitle}</p>
          </div>

          <div className="static-grid">
            {contacts.map((item) => (
              <article key={item.title} className="static-card static-contact-card">
                <div className="static-contact-icon">{item.icon}</div>
                <h3>{item.title}</h3>
                <p className="static-contact-value">{item.value}</p>
                <span>{item.note}</span>
              </article>
            ))}
          </div>

          <div className="static-contact-hours">
            <ClockCircleOutlined />
            <span>Đội ngũ vận hành luôn theo dõi và hỗ trợ hệ thống trong khung giờ linh hoạt, kể cả cuối tuần khi có yêu cầu gấp.</span>
          </div>

          <div className="static-actions">
            <Link to="/">
              <Button icon={<HomeOutlined />}>Về trang chủ</Button>
            </Link>
            <Link to="/courts">
              <Button type="primary">Đặt sân ngay</Button>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div
      className="static-info-page static-info-no-hero"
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
