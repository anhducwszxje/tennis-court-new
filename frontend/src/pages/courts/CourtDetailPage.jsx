// import React from 'react';
// import { useParams } from 'react-router-dom';
// import { Result, Button } from 'antd';


// /**
//  * CourtDetailPage - Placeholder (Người 2 sẽ implement)
//  */
// const CourtDetailPage = () => {
//   const { id } = useParams();

//   return (
//     <div style={{ paddingTop: 120, minHeight: '80vh' }}>
//       <Result
//         status="info"
//         title={`Chi tiết Sân Tennis #${id}`}
//         subTitle="Trang này sẽ được Người 2 (Court Management) implement chi tiết"
//         extra={[
//           <Link to="/courts" key="back">
//             <Button type="primary">Quay lại danh sách</Button>
//           </Link>
//         ]}
//       />
//     </div>
//   );
// };

// export default CourtDetailPage;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Row, Col, Button, Tag, Rate, Divider, Tabs, Card, Avatar, Spin, Empty } from 'antd';
import {
  EnvironmentOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  CheckCircleOutlined,
  StarFilled,
  UserOutlined,
  CalendarOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import useFetch from '../../hooks/useFetch';
import { COURT_TYPE_LABELS, SURFACE_TYPE_LABELS } from '../../utils/constants';
import reviewAPI from '../../services/reviewAPI';
import './CourtDetailPage.css';

const { TabPane } = Tabs;

/**
 * CourtDetailPage Component - Chi tiết sân tennis
 */
const CourtDetailPage = () => {
  const { courtId } = useParams();
  const navigate = useNavigate();
  
  // Fetch court detail from API
  const { data: court, loading, error } = useFetch(`/courts/${courtId}`, {}, true);

  const displayCourt = court;
  const [selectedImage, setSelectedImage] = useState(0);
    const getImageUrl = (url) => {
      if (!url) return null;
      if (url.startsWith('http')) return url;
      return url.startsWith('/') ? url : `/${url}`;
    };

  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    if (courtId) {
      const fetchReviewData = async () => {
        setLoadingReviews(true);
        try {
          const [resReviews, resAvg, resCount] = await Promise.all([
            reviewAPI.getByCourtId(courtId),
            reviewAPI.getAverageRatingByCourtId(courtId),
            reviewAPI.countReviewsByCourtId(courtId)
          ]);
          if (resReviews?.result) setReviews(resReviews.result);
          if (resAvg?.result !== undefined && resAvg?.result !== null) setAvgRating(Number(resAvg.result).toFixed(1));
          if (resCount?.result !== undefined && resCount?.result !== null) setReviewCount(resCount.result);
        } catch (err) {
          console.error("Failed to fetch review data", err);
        } finally {
          setLoadingReviews(false);
        }
      };
      fetchReviewData();
    }
  }, [courtId]);

  const handleBookNow = () => {
    // Navigate to booking page with courtId
    navigate(`/booking/${courtId}`);
  };

  const handleGoBack = () => {
    navigate('/courts');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (error || !displayCourt) {
    return (
      <div className="error-container">
        <Empty description="Không tìm thấy thông tin sân" />
        <Button type="primary" onClick={handleGoBack} style={{ marginTop: 20 }}>
          Quay lại danh sách
        </Button>
      </div>
    );
  }

  return (
    <div className="court-detail-page">
      {/* Back Button */}
      <div className="back-button-container">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={handleGoBack}
          className="back-button"
        >
          Quay lại
        </Button>
      </div>

      {/* Hero Section */}
      <section className="court-hero">
        <div className="container">
          <Row gutter={[24, 24]}>
            {/* Image Gallery */}
            <Col xs={24} lg={14}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="image-gallery"
              >
                <div className="main-image">
                  <img
                    src={displayCourt.images?.length > 0 ? 
                      (getImageUrl(displayCourt.images[selectedImage]?.url) || displayCourt.imageUrl || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800')
                      : (displayCourt.imageUrl || 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800')}
                    alt={displayCourt.name}
                  />
                  <div className="image-tags">
                    <Tag className="type-tag" color="green">
                      {COURT_TYPE_LABELS[displayCourt.courtType] || displayCourt.courtType}
                    </Tag>
                    <Tag className="surface-tag">
                      {SURFACE_TYPE_LABELS[displayCourt.surfaceType] || displayCourt.surfaceType}
                    </Tag>
                  </div>
                </div>
                {displayCourt.images && displayCourt.images.length > 1 && (
                  <div className="thumbnail-gallery">
                    {displayCourt.images.map((img, index) => (
                      <div
                        key={index}
                        className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                        onClick={() => setSelectedImage(index)}
                      >
                        <img src={img?.url ? (getImageUrl(img.url) || img.url) : img} alt={`View ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </Col>

            {/* Info & Booking */}
            <Col xs={24} lg={10}>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="court-info-card"
              >
                <div className="court-header">
                  <h1 className="court-title">{displayCourt.name}</h1>
                  <div className="court-rating-section">
                    <StarFilled className="star-icon" />
                    <span className="rating-value">{avgRating > 0 ? avgRating : 0}</span>
                    <span className="rating-count">({reviewCount} đánh giá)</span>
                  </div>
                </div>

                <div className="court-location">
                  <EnvironmentOutlined className="location-icon" />
                  <span>{displayCourt.address}</span>
                </div>

                <Divider />

                <div className="court-details">
                  <div className="detail-item">
                    <DollarOutlined className="detail-icon" />
                    <div className="detail-content">
                      <span className="detail-label">Giá thuê</span>
                      <span className="detail-value price">
                        {(displayCourt.pricePerHour || 0).toLocaleString()}đ
                        <span className="price-unit">/giờ</span>
                      </span>
                    </div>
                  </div>

                  <div className="detail-item">
                    <ClockCircleOutlined className="detail-icon" />
                    <div className="detail-content">
                      <span className="detail-label">Giờ mở cửa</span>
                      <span className="detail-value">
                        {displayCourt.openingHours?.weekday || '06:00 - 22:00'}
                      </span>
                    </div>
                  </div>

                  <div className="detail-item">
                    <CheckCircleOutlined className="detail-icon" />
                    <div className="detail-content">
                      <span className="detail-label">Trạng thái</span>
                      <Tag color={displayCourt.isActive ? 'success' : 'error'}>
                        {displayCourt.isActive ? 'Đang hoạt động' : 'Tạm đóng'}
                      </Tag>
                    </div>
                  </div>
                </div>

                <Divider />

                <div className="booking-section">
                  <Button
                    type="primary"
                    size="large"
                    icon={<CalendarOutlined />}
                    onClick={handleBookNow}
                    disabled={!displayCourt.isActive}
                    className="booking-button"
                    block
                  >
                    Đặt sân ngay
                  </Button>
                  <p className="booking-note">
                    * Vui lòng đặt sân trước ít nhất 2 giờ
                  </p>
                </div>
              </motion.div>
            </Col>
          </Row>
        </div>
      </section>

      {/* Details Section */}
      <section className="court-details-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Tabs defaultActiveKey="1" className="detail-tabs">
              {/* Description Tab */}
              <TabPane tab="Mô tả" key="1">
                <div className="tab-content">
                  <h3>Về sân tennis này</h3>
                  <p className="description-text">
                    {displayCourt.description || 'Sân tennis chất lượng cao với đầy đủ tiện nghi.'}
                  </p>
                </div>
              </TabPane>

              {/* Amenities Tab */}
              <TabPane tab="Tiện ích" key="2">
                <div className="tab-content">
                  <h3>Tiện nghi & Dịch vụ</h3>
                  <Row gutter={[16, 16]} className="amenities-grid">
                    {displayCourt.amenities?.map((amenity, index) => (
                      <Col xs={12} sm={8} md={6} key={index}>
                        <div className={`amenity-item ${amenity.available ? 'available' : 'unavailable'}`}>
                          <span className="amenity-icon">{amenity.icon}</span>
                          <span className="amenity-name">{amenity.name}</span>
                          {amenity.available && <CheckCircleOutlined className="check-icon" />}
                        </div>
                      </Col>
                    ))}
                  </Row>
                </div>
              </TabPane>

              {/* Reviews Tab */}
              <TabPane tab={`Đánh giá (${reviews.length})`} key="3">
                <div className="tab-content">
                  <div className="reviews-header">
                    <div className="overall-rating">
                      <div className="rating-number">{avgRating > 0 ? avgRating : 0}</div>
                      <Rate disabled allowHalf value={Number(avgRating) || 0} />
                      <div className="rating-text">
                        Dựa trên {reviewCount} đánh giá
                      </div>
                    </div>
                  </div>

                  <Divider />

                  <div className="reviews-list">
                    {loadingReviews ? (
                      <div style={{ textAlign: 'center', padding: '20px' }}><Spin /></div>
                    ) : reviews.length > 0 ? (
                      reviews.map((review) => (
                        <Card key={review.id} className="review-card">
                          <div className="review-header">
                            <Avatar icon={<UserOutlined />} src={review.avatarUrl} />
                            <div className="review-user-info">
                              <span className="user-name">{review.username || 'Người dùng'}</span>
                              <Rate disabled defaultValue={review.rating} />
                            </div>
                            <span className="review-date">{review.createdAt ? new Date(review.createdAt).toLocaleDateString('vi-VN') : 'Gần đây'}</span>
                          </div>
                          <p className="review-comment">{review.comment}</p>
                                {review.imagePaths && review.imagePaths.length > 0 && (
                                  <div className="review-images">
                                    {review.imagePaths.map((path, idx) => (
                                      <img key={idx} src={getImageUrl(path) || path} alt="review" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, marginRight: 8 }} />
                                    ))}
                                  </div>
                                )}
                        </Card>
                      ))
                    ) : (
                      <Empty description="Chưa có đánh giá nào" />
                    )}
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="cta-content"
          >
            <h2 className="cta-title">Sẵn sàng chơi tennis?</h2>
            <p className="cta-description">
              Đặt sân ngay hôm nay và tận hưởng trải nghiệm chơi tennis tuyệt vời
            </p>
            <Button
              type="primary"
              size="large"
              icon={<CalendarOutlined />}
              onClick={handleBookNow}
              disabled={!displayCourt.isActive}
              className="cta-button"
            >
              Đặt sân ngay
            </Button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default CourtDetailPage;
